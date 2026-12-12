#include <iostream>
#include <string>
#include <vector>
#include <map>

using namespace std;

int main() {
    map<string, int> d;
    vector<string> d_raktai;
    if (d.count("b") == 0) d_raktai.push_back("b");
    d["b"] = 2;
    if (d.count("a") == 0) d_raktai.push_back("a");
    d["a"] = 1;
    if (d.count("b") == 0) d_raktai.push_back("b");
    d["b"] = 3;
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
