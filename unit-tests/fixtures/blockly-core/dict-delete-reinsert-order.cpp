#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
#include <map>

using namespace std;

int main() {
    map<string, int> d = {{"b", 2}, {"a", 1}};
    vector<string> d_raktai = {"b", "a"};
    d.at("b");
    d.erase("b");
    d_raktai.erase(find(d_raktai.begin(), d_raktai.end(), "b"));
    if (d.count("b") == 0) d_raktai.push_back("b");
    d["b"] = 4;
    cout << "{";
    for (int i = 0; i < d_raktai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << d_raktai[i];
        cout << ": ";
        cout << d.at(d_raktai[i]);
    }
    cout << "}" << "\n";
    return 0;
}
