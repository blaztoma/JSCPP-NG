#include <iostream>
#include <string>

using namespace std;

int main() {
    string tekstas = "  labas  ";
    tekstas.erase(0, tekstas.find_first_not_of(' '));
    tekstas.erase(tekstas.find_last_not_of(' ') + 1);
    cout << tekstas << "\n";
    return 0;
}
