#include <cctype>
#include <iostream>
#include <string>

using namespace std;

int main() {
    string tekstas = "laBAS rYTAS";
    for (char& raide : tekstas) {
        raide = toupper(raide);
    }
    cout << tekstas << "\n";
    return 0;
}
